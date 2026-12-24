import { useEffect, useState } from 'react'
import { TIPS } from './constants'
import { loadSettings, saveSettings } from '@/game/voyage'
import type { GameState } from '@/core'

/** Long enough to read it while walking. */
const SHOWN_MS = 9000

/** The tip that fits the moment, until the player has had time to read it. */
export const useTip = (state: GameState) => {
  const [read, setRead] = useState(() => loadSettings().tips)
  const tip = TIPS.find(({ id, isDue }) => !read.includes(id) && isDue(state))
  const id = tip?.id

  const markAsRead = (tipId: string) => {
    const tips = [...loadSettings().tips, tipId]
    saveSettings({ tips })
    setRead(tips)
  }

  useEffect(() => {
    if (!id) return
    const timer = setTimeout(() => markAsRead(id), SHOWN_MS)
    return () => clearTimeout(timer)
  }, [id])

  return { tip, markAsRead }
}
