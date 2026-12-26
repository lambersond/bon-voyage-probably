import { useEffect, useRef, useState } from 'react'
import { TIPS } from './constants'
import { loadSettings, saveSettings } from '@/game/voyage'
import type { GameState } from '@/core'

/** Seconds on screen, long enough to read it while walking. */
const SHOWN_FOR = 9

/**
 * The tip that fits the moment, until the player has had time to read it, even
 * if the moment passes. There is none, and no time counts, while they have
 * something else to look at.
 */
export const useTip = (state: GameState, isFree: boolean) => {
  const [read, setRead] = useState(() => loadSettings().tips)
  const [begun, setBegun] = useState<string>()
  const seconds = useRef<Record<string, number>>({})
  const due = TIPS.find(
    ({ id, isDue }) => !read.includes(id) && (id === begun || isDue(state)),
  )
  const tip = isFree ? due : undefined
  const id = tip?.id

  const markAsRead = () => {
    if (!due) return
    const tips = [...loadSettings().tips, due.id]
    saveSettings({ tips })
    setRead(tips)
  }

  useEffect(() => {
    if (!id) return
    const timer = setInterval(() => {
      if (document.visibilityState !== 'visible') return
      const shown = (seconds.current[id] ?? 0) + 1
      seconds.current[id] = shown
      setBegun(id)
      if (shown === SHOWN_FOR) markAsRead()
    }, 1000)
    return () => clearInterval(timer)
  }, [id])

  /** A panel says it all, even about a tip that something else hides. */
  const readIn = (panel: string) => {
    if (due?.panel === panel) markAsRead()
  }

  return { tip, readIn }
}
