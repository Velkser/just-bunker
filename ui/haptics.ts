const KEY = 'bunker.calm'

/** Patterns from the art direction; one place to keep them. */
export const BUZZ = {
  turn: [40, 60, 40],
  tenLeft: [15],
  select: [8],
  confirm: [30],
  opened: [25, 40, 25],
  exiled: [120, 60, 200],
  threat: [12],
  tap: [10],
} as const

/** The in-app switch that turns haptics off, kept on this device. */
export const calmEnabled = () => typeof localStorage !== 'undefined' && localStorage.getItem(KEY) === '1'
export const setCalm = (calm: boolean) => localStorage.setItem(KEY, calm ? '1' : '0')

export function buzz(pattern: readonly number[]) {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return
  if (calmEnabled() || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  navigator.vibrate([...pattern])
}
