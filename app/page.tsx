import { readTheme } from '../theme/readTheme.ts'
import { HomeScreen } from '../ui/HomeScreen.tsx'

export default async function HomePage() {
  return <HomeScreen theme={await readTheme()} />
}
