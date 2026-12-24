import { useState } from 'react'
import { loadSettings, saveSettings } from '@/game/voyage'
import { Walker } from '@/game/walker'
import type { GameSession } from '@/game/session'

/** The walker for this voyage, at the speed the player likes. */
export const useWalker = (session: GameSession) => {
  const [walker] = useState(() => {
    const made = new Walker(session)
    made.setBrisk(loadSettings().brisk)
    return made
  })
  const [brisk, setBrisk] = useState(() => loadSettings().brisk)

  const changeBrisk = (next: boolean) => {
    walker.setBrisk(next)
    setBrisk(next)
    saveSettings({ brisk: next })
  }

  return { walker, brisk, changeBrisk }
}
