'use client'

import { useRouter } from 'next/navigation'
import { EndScreen } from '../end-screen'
import { Game } from '../game'
import { useVoyage } from './use-voyage'
import { PropPicture } from '@/components/common/prop-picture'
import { TitleScreen } from '@/components/title-screen'
import { abandonVoyage, leaveVoyage, startVoyage } from '@/game/voyage'

/** The whole voyage: from boarding, through the day, to the final bill. */
export function PlayScreen() {
  const voyage = useVoyage()
  const router = useRouter()
  const leave = () => {
    leaveVoyage()
    router.push('/')
  }

  switch (voyage.status) {
    case 'idle': {
      return <TitleScreen />
    }
    case 'boarding': {
      return (
        <main className='sea grid min-h-dvh place-items-center p-6'>
          <div role='status' className='sheet px-8 py-7 text-center'>
            <PropPicture kind='lifeboat' scale={3} />
            <p className='heading mt-4 text-sm'>Finding you a ship...</p>
          </div>
        </main>
      )
    }
    case 'playing': {
      return (
        <Game
          key={voyage.session.info.runId ?? voyage.session.info.seed}
          session={voyage.session}
          notice={voyage.notice}
          onLeave={leave}
          onAbandon={abandonVoyage}
        />
      )
    }
    case 'ended': {
      return (
        <EndScreen
          session={voyage.session}
          result={voyage.result}
          delivery={voyage.delivery}
          onAgain={() => void startVoyage(voyage.session.info.mode)}
          onTitle={leave}
        />
      )
    }
  }
}
