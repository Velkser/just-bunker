'use client'

import { type ReactNode, useLayoutEffect, useRef } from 'react'

const WIDTH = 1920
const HEIGHT = 1080

/** The shared screen is drawn once at 1920x1080, dark, and scaled to fit the window: nothing reflows, nothing scrolls. */
export function TableStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const fit = () => ref.current?.style.setProperty('--stage-scale', String(Math.min(innerWidth / WIDTH, innerHeight / HEIGHT)))
    fit()
    addEventListener('resize', fit)
    document.documentElement.classList.add('table-page')
    return () => {
      removeEventListener('resize', fit)
      document.documentElement.classList.remove('table-page')
    }
  }, [])
  return (
    <div ref={ref} className="stage theme-dark dark text-[28px] leading-[1.3]">
      {children}
    </div>
  )
}

/** The stage's scale on screen, to turn measured rectangles back into stage pixels. */
export function stageScale(el: Element) {
  const stage = el.closest('.stage')
  return stage ? stage.getBoundingClientRect().width / WIDTH : 1
}
