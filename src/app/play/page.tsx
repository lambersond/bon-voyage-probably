import { PlayScreen } from '@/components/play/play-screen'
import { TitleScreen } from '@/components/title-screen'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Play' }

export default function PlayPage() {
  return (
    <PlayScreen>
      <TitleScreen />
    </PlayScreen>
  )
}
