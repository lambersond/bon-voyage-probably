'use client'

import { useRouter } from 'next/navigation'
import { EndScreen } from '../end-screen'
import { Game } from '../game'
import { useVoyage } from './use-voyage'
import { PropPicture } from '@/components/common/prop-picture'
import {
  abandonVoyage,
  leaveVoyage,
  startTestVoyage,
  startVoyage,
} from '@/game/voyage'
import type { ReactNode } from 'react'

/**
 * The whole voyage: from boarding, through the day, to the final bill. The
 * children are the way aboard.
 */
export function PlayScreen({
  isTest = false,
  children,
}: Readonly<{ isTest?: boolean; children: ReactNode }>) {
  const voyage = useVoyage(isTest)
  const router = useRouter()
  const leave = () => {
    leaveVoyage()
    if (!isTest) router.push('/')
  }

  switch (voyage.status) {
    case 'idle': {
      return children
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
      const { session, result, delivery } = voyage
      const { mode, seed } = session.info
      const ways =
        mode === 'test'
          ? {
              onAgain: () => startTestVoyage(),
              onSame: () => startTestVoyage(seed),
            }
          : { onAgain: () => void startVoyage(mode) }
      return (
        <EndScreen
          session={session}
          result={result}
          delivery={delivery}
          {...ways}
          onTitle={leave}
        />
      )
    }
  }
}
