export const THEMES = ['auto', 'light', 'dark'] as const
export type Theme = (typeof THEMES)[number]
export const THEME_COOKIE = 'theme'

export function isTheme(value: unknown): value is Theme {
  return THEMES.some(theme => theme === value)
}

/** The classes that pin a screen's scheme: ours for the tokens, modo-ui's for its components. 'auto' pins nothing, so the OS scheme applies. */
export function themeClass(theme: Theme): string {
  return theme === 'auto' ? '' : `theme-${theme} ${theme}`
}
