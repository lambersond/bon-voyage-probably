import { useEffect } from 'react'
import type { Walker } from '@/game/walker'

const MINUTE_MS = 1000

/** Lets a minute pass every second for as long as the player rests or swims. */
export const usePastime = (walker: Walker, isPassing: boolean) => {
  useEffect(() => {
    if (!isPassing) return
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') walker.rest()
    }, MINUTE_MS)
    return () => clearInterval(timer)
  }, [walker, isPassing])
}
