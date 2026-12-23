import { useState } from 'react'
import { useGameEvents } from '../hooks/use-game-events'
import type { Changes } from './types'
import type { GameSession } from '@/game/session'

/** The latest change of each stat, for the numbers that float past. */
export const useStatChanges = (session: GameSession): Changes => {
  const [changes, setChanges] = useState<Changes>({})
  useGameEvents(session, event => {
    if (event.t !== 'stat' || event.delta === 0) return
    const { stat, delta } = event
    setChanges(old => ({
      ...old,
      [stat]: { delta, id: (old[stat]?.id ?? 0) + 1 },
    }))
  })
  return changes
}
