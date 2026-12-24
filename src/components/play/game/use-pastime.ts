import { useEffect } from 'react'
import type { GameSession } from '@/game/session'

const MINUTE_MS = 1000

/** Lets a minute pass every second for as long as the player rests. */
export const usePastime = (session: GameSession, isPassing: boolean) => {
  useEffect(() => {
    if (!isPassing) return
    const timer = setInterval(() => {
      // They may have got up just now. Then a wait would take five minutes.
      const isResting = session.getState().pastime !== undefined
      if (isResting && document.visibilityState === 'visible') {
        session.dispatch({ t: 'wait' })
      }
    }, MINUTE_MS)
    return () => clearInterval(timer)
  }, [session, isPassing])
}
