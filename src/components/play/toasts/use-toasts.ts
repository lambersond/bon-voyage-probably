import { useEffect, useRef, useState } from 'react'
import { useGameEvents } from '../hooks/use-game-events'
import { ACHIEVEMENTS } from '@/core'
import type { Toast } from './types'
import type { GameSession } from '@/game/session'

const SHOWN_MS = 4200
const CROWDED_MS = 2400
const MOST = 3

const badgeName = (id: string) =>
  ACHIEVEMENTS.find(achievement => achievement.id === id)?.name ?? id

/**
 * Short messages from the game, oldest first. Each goes away by itself. A long
 * action can bring many at once, so the rest wait for their turn. A key that is
 * pressed over and over does not bring the same one again.
 */
export const useToasts = (session: GameSession, notice?: string) => {
  const nextId = useRef(1)
  const [toasts, setToasts] = useState<Toast[]>(() =>
    notice ? [{ id: 0, text: notice, prize: false }] : [],
  )
  const oldest = toasts[0]?.id
  const crowded = toasts.length > 1

  const add = (text: string, prize: boolean) => {
    const toast = { id: nextId.current++, text, prize }
    setToasts(old =>
      old.some(other => other.text === text) ? old : [...old, toast],
    )
  }

  useGameEvents(session, event => {
    if (event.t === 'toast') add(event.text, false)
    if (event.t === 'achievement') add(`Badge: ${badgeName(event.id)}`, true)
  })

  useEffect(() => {
    if (oldest === undefined) return
    const timer = setTimeout(
      () => setToasts(old => old.filter(toast => toast.id !== oldest)),
      crowded ? CROWDED_MS : SHOWN_MS,
    )
    return () => clearTimeout(timer)
  }, [oldest, crowded])

  return toasts.slice(0, MOST)
}
