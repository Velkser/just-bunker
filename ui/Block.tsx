'use client'

import { type ButtonHTMLAttributes, type ReactNode, useEffect, useRef, useState } from 'react'
import { buzz, BUZZ } from './haptics.ts'

type Tone = 'primary' | 'secondary' | 'danger' | 'ghost'

type BlockProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
  tone?: Tone
  dense?: boolean
  full?: boolean
  type?: 'button' | 'submit'
}

/** The printed-block button: edge, hard shadow, pressed with a 3 px drop. */
export function Block({ tone = 'secondary', dense, full, type = 'button', className = '', ...props }: BlockProps) {
  return (
    <button
      {...props}
      type={type}
      data-tone={tone}
      data-size={dense ? 'dense' : undefined}
      data-block={full ? 'true' : undefined}
      className={`btn ${className}`}
    />
  )
}

const HOLD_MS = 500

/** Press and hold for half a second to confirm; letting go cancels. Enter or Space held works the same. */
export function HoldBlock({
  children,
  onConfirm,
  tone = 'danger',
  full = true,
  disabled,
  hint,
}: {
  children: ReactNode
  onConfirm: () => void
  tone?: Tone
  full?: boolean
  disabled?: boolean
  hint?: string
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [holding, setHolding] = useState(false)

  const stop = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setHolding(false)
  }
  const start = () => {
    if (timer.current || disabled) return
    setHolding(true)
    timer.current = setTimeout(() => {
      timer.current = null
      setHolding(false)
      buzz(BUZZ.confirm)
      onConfirm()
    }, HOLD_MS)
  }
  useEffect(() => stop, [])

  return (
    <button
      type="button"
      disabled={disabled}
      data-tone={tone}
      data-block={full ? 'true' : undefined}
      data-holding={holding}
      aria-description={hint}
      className="btn"
      onPointerDown={event => {
        event.currentTarget.setPointerCapture(event.pointerId)
        start()
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onContextMenu={event => event.preventDefault()}
      onKeyDown={event => {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault()
          if (!event.repeat) start()
        }
      }}
      onKeyUp={stop}
      onBlur={stop}
    >
      <span className="btn-fill" aria-hidden />
      {children}
    </button>
  )
}

/** One choice out of a few, as printed blocks. */
export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
  disabled,
}: {
  value: T | null
  options: { value: T; label: ReactNode }[]
  onChange: (value: T) => void
  label: string
  disabled?: boolean
}) {
  return (
    <div role="radiogroup" aria-label={label} className="seg">
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          disabled={disabled}
          onClick={() => {
            buzz(BUZZ.select)
            onChange(option.value)
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
