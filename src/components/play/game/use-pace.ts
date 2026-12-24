import { useEffect, useState } from 'react'
import { loadSettings, saveSettings } from '@/game/voyage'
import type { GameState } from '@/core'
import type { GameSession } from '@/game/session'

/** How many steps take a minute, as the player likes it. */
export const usePace = (session: GameSession, state: GameState) => {
  const [pace, setPace] = useState(() => loadSettings().pace)

  // The rules refuse it during a talk or a countdown, so it is tried again.
  useEffect(() => {
    if (state.pace !== pace) session.dispatch({ t: 'pace', steps: pace })
  }, [session, state, pace])

  const changePace = (steps: number) => {
    setPace(steps)
    saveSettings({ pace: steps })
  }

  return { pace, changePace }
}
