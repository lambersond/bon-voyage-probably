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
 * A key that is pressed over and over does not bring the same message again. An
 * urgent one goes first, and takes the place of the last one.
 */
const lineUp = (old: Toast[], toast: Toast) => {
  if (old.some(({ text }) => text === toast.text)) return old
  return toast.isUrgent
    ? [toast, ...old.filter(({ isUrgent }) => !isUrgent)]
    : [...old, toast]
}

/**
 * Short messages from the game, oldest first. Each goes away by itself. A long
 * action can bring many at once, so the rest wait for their turn.
 */
export const useToasts = (session: GameSession, notice?: string) => {
  const nextId = useRef(1)
  const [toasts, setToasts] = useState<Toast[]>(() =>
    notice ? [{ id: 0, text: notice }] : [],
  )
  const oldest = toasts[0]?.id
  const crowded = toasts.length > 1

  const add = (message: Omit<Toast, 'id'>) => {
    const toast = { ...message, id: nextId.current++ }
    setToasts(old => lineUp(old, toast))
  }

  useGameEvents(session, event => {
    if (event.t === 'toast') {
      add({ text: event.text, isUrgent: event.isUrgent })
    }
    if (event.t === 'achievement') {
      add({ text: `Badge: ${badgeName(event.id)}`, isPrize: true })
    }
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
