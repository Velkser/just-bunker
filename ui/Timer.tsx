'use client'

import { useEffect, useRef, useState } from 'react'

const RETRY_MS = 4000

/** Counts down to a server deadline; once it passes, calls onExpire (again every few seconds until the phase moves on). */
export function Timer({
  deadline,
  clockOffset,
  onExpire,
  className = '',
}: {
  deadline: number
  clockOffset: number
  onExpire?: () => void
  className?: string
}) {
  const [now, setNow] = useState(() => Date.now() + clockOffset)
  const lastCall = useRef(0)

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now() + clockOffset), 250)
    return () => clearInterval(id)
  }, [clockOffset])

  const left = Math.max(0, Math.ceil((deadline - now) / 1000))
  useEffect(() => {
    if (left > 0 || !onExpire) return
    if (Date.now() - lastCall.current < RETRY_MS) return
    lastCall.current = Date.now()
    onExpire()
  }, [left, onExpire, now])

  const minutes = Math.floor(left / 60)
  const seconds = String(left % 60).padStart(2, '0')
  return (
    <span className={`tabular-nums font-800 ${left <= 10 ? 'text-stamp' : ''} ${className}`} role="timer">
      {minutes}:{seconds}
    </span>
  )
}
