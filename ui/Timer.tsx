'use client'

import { useEffect, useRef, useState } from 'react'
import { buzz, BUZZ } from './haptics.ts'

/** Counts down to a server deadline. Moving the game on after it is the room view's job (useRoomView), not the clock's. */
export function useCountdown(deadline: number, clockOffset: number, warn = false) {
  const [now, setNow] = useState(() => Date.now() + clockOffset)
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
    if (warn && left === 10) buzz(BUZZ.tenLeft)
  }, [left, warn])

  return { left, fraction: left / total }
}

export const clock = (left: number) => `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`

/** The digits of a countdown in the ledger face. */
export function Timer({
  deadline,
  clockOffset,
  warn,
  className = '',
}: {
  deadline: number
  clockOffset: number
  warn?: boolean
  className?: string
}) {
  const { left } = useCountdown(deadline, clockOffset, warn)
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
