'use client'

import { useEffect, useRef, useState } from 'react'
import { buzz, BUZZ } from './haptics.ts'

const RETRY_MS = 4000

/** Counts down to a server deadline; once it passes, calls onExpire (again every few seconds until the phase moves on). */
export function useCountdown(deadline: number, clockOffset: number, onExpire?: () => void, warn = false) {
  const [now, setNow] = useState(() => Date.now() + clockOffset)
  const lastCall = useRef(0)
  const first = useRef({ deadline, left: 0 })

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now() + clockOffset), 250)
    return () => clearInterval(id)
  }, [clockOffset])

  const left = Math.max(0, Math.ceil((deadline - now) / 1000))
  // The length of this countdown is what was left when it was first seen: the bar shrinks from there.
  if (first.current.deadline !== deadline || first.current.left === 0) first.current = { deadline, left }
  const total = Math.max(first.current.left, 1)

  useEffect(() => {
    if (left > 0 || !onExpire) return
    if (Date.now() - lastCall.current < RETRY_MS) return
    lastCall.current = Date.now()
    onExpire()
  }, [left, onExpire, now])

  useEffect(() => {
    if (warn && left === 10) buzz(BUZZ.tenLeft)
  }, [left, warn])

  return { left, fraction: left / total }
}

export const clock = (left: number) => `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`

/** The digits of a countdown in the ledger face. */
export function Timer({
  deadline,
  clockOffset,
  onExpire,
  warn,
  className = '',
}: {
  deadline: number
  clockOffset: number
  onExpire?: () => void
  warn?: boolean
  className?: string
}) {
  const { left } = useCountdown(deadline, clockOffset, onExpire, warn)
  return (
    <span className={`mono ${left <= 10 ? 'text-accent' : ''} ${className}`} role="timer">
      {clock(left)}
    </span>
  )
}

/** A 4 px bar that shrinks with the time left (scaleX only). */
export function TimerBar({ deadline, clockOffset }: { deadline: number; clockOffset: number }) {
  const { fraction } = useCountdown(deadline, clockOffset)
  return (
    <span aria-hidden className="block h-1 w-full origin-left bg-accent" style={{ transform: `scaleX(${fraction})`, transition: 'transform 250ms linear' }} />
  )
}
