import { cookies } from 'next/headers'
import { isTheme, type Theme, THEME_COOKIE } from './Theme.ts'

/** The theme this browser chose, read on the server so the first paint is already right. */
export async function readTheme(): Promise<Theme> {
  const stored = (await cookies()).get(THEME_COOKIE)?.value
  return isTheme(stored) ? stored : 'auto'
}
