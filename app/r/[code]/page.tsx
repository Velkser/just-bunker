import { readTheme } from '../../../theme/readTheme.ts'
import { PlayerScreen } from '../../../ui/PlayerScreen.tsx'

export default async function PlayerPage({ params }: PageProps<'/r/[code]'>) {
  return <PlayerScreen code={(await params).code.toUpperCase()} theme={await readTheme()} />
}
